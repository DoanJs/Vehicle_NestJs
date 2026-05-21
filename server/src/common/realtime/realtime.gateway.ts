// src/common/realtime/realtime.gateway.ts

import {
  ConnectedSocket,
  MessageBody,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({
  namespace: '/realtime',
  cors: {
    origin: '*',
  },
})
export class RealtimeGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  handleConnection(client: Socket) {
    console.log('Socket connected:', client.id);
  }

  handleDisconnect(client: Socket) {
    console.log('Socket disconnected:', client.id);
  }

  @SubscribeMessage('subscribe')
  async subscribe(
    @MessageBody() body: { room: string },
    @ConnectedSocket() client: Socket,
  ) {
    await client.join(body.room);

    client.emit('subscribed', {
      room: body.room,
      message: `Subscribed to ${body.room}`,
    });
  }

  @SubscribeMessage('unsubscribe')
  async unsubscribe(
    @MessageBody() body: { room: string },
    @ConnectedSocket() client: Socket,
  ) {
    await client.leave(body.room);

    client.emit('unsubscribed', {
      room: body.room,
      message: `Unsubscribed from ${body.room}`,
    });
  }

  emitToRoom(room: string, event: string, payload: any) {
    this.server.to(room).emit(event, payload);
  }

  emitToAll(event: string, payload: any) {
    this.server.emit(event, payload);
  }
}