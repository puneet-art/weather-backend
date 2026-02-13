import { Entity, Column, PrimaryGeneratedColumn, Index } from 'typeorm';

@Entity()
export class Weather {
  @PrimaryGeneratedColumn()
  id: number;

  @Index()
  @Column()
  city: string;

  @Column({ type: 'jsonb' })
  data: any;

  @Index()
  @Column()
  type: string; // 'current' or 'forecast'

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  updatedAt: Date;
}
