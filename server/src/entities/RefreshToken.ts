import { PrimaryGeneratedColumn,Entity,Column, ManyToOne, CreateDateColumn, JoinColumn } from "typeorm";
import { User } from "./User";

@Entity("refresh_token")
export class RefreshToken{
  @PrimaryGeneratedColumn('uuid')
  id!:string;

  @Column({type :"varchar",unique:true})
  token!:string;

  @ManyToOne(()=>User,{onDelete:"CASCADE"})
  @JoinColumn({name:"userId"})
  user!:User

  @Column({type:"timestamp"})
  expiresAt!:Date;

  @CreateDateColumn()
  createdAt!:Date;

}