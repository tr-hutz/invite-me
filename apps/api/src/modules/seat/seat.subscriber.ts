import { OnModuleInit } from "@nestjs/common";
import { SeatGateway } from "./seat.gateway";
import Redis from "ioredis";

export class SeatSubscriber implements OnModuleInit {
  private sub = new Redis();

  constructor(private gateway: SeatGateway) { }

  onModuleInit() {
    this.sub.subscribe('seat_release');

    this.sub.on('message', (channel, message) => {
      if (channel === 'seat_release') {
        const data = JSON.parse(message);

        this.gateway.broadcastSeatUpdate(data.eventId, {
          status: 'AVAILABLE'
        });
      }
    });
  }

}