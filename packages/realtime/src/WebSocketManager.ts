import { Server } from 'socket.io';
import type { Server as HttpServer } from 'http';
import Redis from 'ioredis';
import { Alert } from '@mindgarden/types';

export class WebSocketManager {
  private io: Server;
  private redis: Redis;

  constructor(server: HttpServer, redisUrl: string) {
    this.io = new Server(server, { cors: { origin: '*' } });
    this.redis = new Redis(redisUrl);
    this.setup();
  }

  private setup() {
    this.io.on('connection', (socket) => {
      socket.on('subscribePatient', (patientId: string) => socket.join(`patient:${patientId}`));
      socket.on('subscribeClinician', (clinicianId: string) => socket.join(`clinician:${clinicianId}`));
    });
  }

  broadcastPatientUpdate(patientId: string, data: any) {
    this.io.to(`patient:${patientId}`).emit('patientUpdate', data);
  }

  sendAlert(clinicianId: string, alert: Alert) {
    this.io.to(`clinician:${clinicianId}`).emit('alert', alert);
  }
}

export default WebSocketManager;

