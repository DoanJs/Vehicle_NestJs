// // src/common/realtime/realtime.service.ts

// import { Injectable } from '@nestjs/common';
// import { RealtimeGateway } from './realtime.gateway';

// @Injectable()
// export class RealtimeService {
//   constructor(private readonly realtimeGateway: RealtimeGateway) {}

//   emitSnapshot(room: string, payload: any) {
//     this.realtimeGateway.emitToRoom(room, 'snapshot', payload);
//   }

//   emitChange(room: string, payload: any) {
//     this.realtimeGateway.emitToRoom(room, 'change', payload);
//   }
// }

// src/common/realtime/realtime.service.ts

import { Injectable } from '@nestjs/common';
import { RealtimeGateway } from './realtime.gateway';

type RoomTarget = string | string[];

@Injectable()
export class RealtimeService {
  constructor(private readonly realtimeGateway: RealtimeGateway) {}

  emitSnapshot(room: RoomTarget, payload: any) {
    this.emitToRooms(room, 'snapshot', payload);
  }

  emitChange(room: RoomTarget, payload: any) {
    this.emitToRooms(room, 'change', payload);
  }

  private emitToRooms(room: RoomTarget, event: string, payload: any) {
    const rooms = Array.isArray(room) ? room : [room];

    rooms.forEach((targetRoom) => {
      this.realtimeGateway.emitToRoom(targetRoom, event, payload);
    });
  }
}
