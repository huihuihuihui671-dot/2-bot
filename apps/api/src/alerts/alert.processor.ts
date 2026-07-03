import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { Injectable, Logger } from '@nestjs/common';
import { OverlayGateway } from '../overlay/overlay.gateway';

export interface AlertJobData {
  creatorId: string;
  type: 'DONATION' | 'SUPER_CHAT' | 'MEMBER';
  viewerName: string;
  viewerAvatar: string;
  amount?: number;
  message?: string;
  audioFileUrl?: string; 
}

@Processor('alerts-queue', { concurrency: 1 })
@Injectable()
export class AlertProcessor extends WorkerHost {
  private readonly logger = new Logger(AlertProcessor.name);

  constructor(private readonly overlayGateway: OverlayGateway) {
    super();
  }

  async process(job: Job<AlertJobData>): Promise<void> {
    this.logger.log(`Processing alert ${job.id} for creator ${job.data.creatorId}`);
    
    // In the future, TTS generation happens here
    const payload = { ...job.data, ttsAudioUrl: null };

    this.overlayGateway.emitAlert(job.data.creatorId, payload);

    await this.delay(10000); // Wait 10 seconds for animation to finish
    this.logger.log(`Alert ${job.id} completed.`);
  }

  private delay(ms: number) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}