import { Field, ID, ObjectType } from '@nestjs/graphql';
import { FileUpload } from '../../files/entities/file-upload.entity';
import { Entity, Column, PrimaryGeneratedColumn, OneToMany } from 'typeorm';

@ObjectType()
@Entity()
export class User {
  @Field(() => ID)
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Field()
  @Column({ unique: true })
  email: string;

  @Column()
  password: string;

  @OneToMany(() => FileUpload, (file) => file.user)
  files: FileUpload[];
}
