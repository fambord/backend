import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity()
export class AppSettings {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('int', { default: 100 })
  pointsPerDollar: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
