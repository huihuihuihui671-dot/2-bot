import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';

@WebSocketGateway({ cors: { origin: '*' }, namespace: '/overlay' })
export class OverlayGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;
  
  private readonly logger = new Logger(OverlayGateway.name);

  handleConnection(client: Socket) {
    const creatorId = client.handshake.query.creatorId as string;
    if (creatorId) {
      client.join(`room_${creatorId}`);
      this.logger.log(`Client attached to overlay room: ${creatorId}`);
    } else {
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  emitAlert(creatorId: string, payload: any) {
    this.server.to(`room_${creatorId}`).emit('new-alert', payload);
  }
}