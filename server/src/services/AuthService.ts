import crypto from 'crypto'
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { AppDataSource } from "../lib/database";
import { User } from "../entities/User";
import { RefreshToken } from "../entities/RefreshToken";

export class AuthService {
  private userRepo = AppDataSource.getRepository(User);
  private tokenRepo = AppDataSource.getRepository(RefreshToken);


  private async generateRefreshToken(user:User):Promise<string>{
    const token = crypto.randomUUID();

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() +30);

    const refreshToken = this.tokenRepo.create({token,user,expiresAt});
    
    await this.tokenRepo.save(refreshToken);

    return token;

  }

  async register(
    email: string,
    username: string,
    password: string,
  ): Promise<{ token: string, refreshToken: string, username:string ,email: string }> {
    const existing = await this.userRepo.findOne({
      where: { email },
    });

    if (existing) throw new Error("Email already in use!");

    const hashed = await bcrypt.hash(password, 10);
    const user = this.userRepo.create({ email, username, password: hashed });
    await this.userRepo.save(user);

    const refreshToken = await this.generateRefreshToken(user);


    const token = jwt.sign(
      { userId: user.id, email: user.email, username: user.username },
      process.env.JWT_SECRET!,
      { expiresIn: "15m" },
    );

    return { token, refreshToken, username: user.username, email: user.email };
  }

  async login(
    email: string,
    password: string,
  ): Promise<{ token: string, refreshToken: string, username: string, email: string }> {
    const user = await this.userRepo.findOne({ where: { email } });
    if (!user) throw new Error("User not found!");

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) throw new Error("Invalid credentials!");

    const token = jwt.sign(
      { userId: user.id,username:user.username, email: user.email },
      process.env.JWT_SECRET!,
      { expiresIn: "15m" },
    );

    const refreshToken = await this.generateRefreshToken(user);

    return { token, refreshToken, username : user.username, email: user.email };
  }

  async refresh(refreshToken:string){
    const existing = await this.tokenRepo.findOne(
      { where:{token:refreshToken},
        relations:{ user: true }
      });

    if(!existing) throw new Error('TOken doesnot Exist!');

    if(existing.expiresAt < new Date()){
      await this.tokenRepo.delete({token:refreshToken});
      throw new Error('expired already');
    }


    const token = jwt.sign(
      {
        userId : existing.user.id,
        username:existing.user.username,
        email: existing.user.email
      },

      process.env.JWT_SECRET!,

      {expiresIn:"15m"}

    );

    //refresh token rotation
    const newRefreshToken =  await this.generateRefreshToken(existing.user);
    await this.tokenRepo.delete({token:refreshToken});

    return {
      accessToken:token,
      refreshToken:newRefreshToken
    }

  };
  

  async logout(refreshToken: string): Promise<void>{
    const result = await this.tokenRepo.delete({token:refreshToken});

    // if(result.affected === 0){
    //   throw new Error("Token not found!");
    // }

  }

}
