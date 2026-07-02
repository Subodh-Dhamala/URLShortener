import {
  Controller,
  Get,
  Post,
  Route, 
  Body,
  Res,
  Request,
  TsoaResponse,
  SuccessResponse,
  Security,
} from 'tsoa';

import { AuthService } from '../services/AuthService';

interface RegisterRequest {
  email: string;
  username: string;
  password: string;
}

interface LoginRequest {
  email: string;
  password: string;
}

interface AuthResponse {
  token: string;
  refreshToken:string;
  email: string;
  username: string;
}

const authService = new AuthService();


@Route('/auth')
export class AuthController extends Controller{

@Get('me')
@Security('jwt')
  async me(@Request() req:any){
  return {
    userId: req.user.userId,
    username: req.user.username,
    email: req.user.email,
  
  }
}

@Post('refresh')
  async refresh(
    @Body() body: {refreshToken:string},
    @Res() errorResponse : TsoaResponse<400,{error:string}>      
){
  try{
  this.setStatus(200);
  return await authService.refresh(body.refreshToken);
  }
  catch(err:any){
    return errorResponse(400,{error:err.message});
  }
}

@Post('logout')
  async logout(
    @Body() body:{refreshToken: string},
    @Res() errorResponse:TsoaResponse<400,{error:string}>
  ){
    try{
    this.setStatus(200);
    await authService.logout(body.refreshToken);
    return {message: 'Logged out successfully!'};
    }
    catch(err:any){
      return errorResponse(400,{error:err.message});
    }
  }

@Post('register')
@SuccessResponse(201, 'Created')
async register(
  @Body() body: RegisterRequest,
  @Res() errorResponse: TsoaResponse<400, { error: string }>
): Promise<AuthResponse> {
  try{
    this.setStatus(201);
    return await authService.register(body.email,body.username, body.password);
  }
  catch(err:any){
    return errorResponse(400,{error: err.message});
  }
}

@Post('login')
@SuccessResponse(200, 'OK')
async login(
  @Body() body: LoginRequest,
  @Res() errorResponse: TsoaResponse<400, { error: string }>
): Promise<AuthResponse> {

try{
  return await authService.login(body.email, body.password);
}

catch(err:any){
  return errorResponse(400,{error:err.message});
}

}



}