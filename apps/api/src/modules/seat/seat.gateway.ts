import { MessageBody, SubscribeMessage, WebSocketGateway, WebSocketServer } from "@nestjs/websockets";
import { Server } from "socket.io";

@WebSocketGateway({
  cors: { origin: '*' }
})
export class SeatGateway {
  @WebSocketServer()
  server!: Server;

  // user join room per event
  @SubscribeMessage('joinEvent')
  handleJoin(@MessageBody() eventId: number) {
    return { joined: eventId };
  }

  broadcastSeatUpdate(eventId: number, payload: any) {
    this.server.emit(`seat:update:${eventId}`, payload);
  }
}
