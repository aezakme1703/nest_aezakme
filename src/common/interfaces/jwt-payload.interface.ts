export interface JwtPayload {
  sub: number;
  login: string;
  tokenType: 'access' | 'refresh';
}