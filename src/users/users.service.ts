import { Injectable, BadRequestException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { RowDataPacket, ResultSetHeader } from 'mysql2/promise';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class UsersService {
  constructor(private db: DatabaseService) {}

  private pool = () => this.db.getPool();

  async createUser(username: string, password: string, role = 'userr') {
    const hashed = await bcrypt.hash(password, 10);
    const [result] = await this.pool().execute<ResultSetHeader>(
      'INSERT INTO userr (username, password, role) VALUES (?, ?, ?)',
      [username, hashed, role],
    );
    return { id: result.insertId, username, role };
  }

  async findByUsername(username: string) {
    const [rows] = await this.pool().execute<RowDataPacket[]>(
    'SELECT id, username, password, role, refresh_token FROM userr WHERE username = ?',
      [username],
    );
    return rows[0];
  }

  async findById(id: number) {
    const [rows] = await this.pool().execute<RowDataPacket[]>(
      'SELECT id, username, role, created_at FROM userr WHERE id = ?',
      [id],
    );
    return rows[0];
  }

  async getAll() {
    const [rows] = await this.pool().execute<RowDataPacket[]>(
      'SELECT id, username, role, created_at FROM userr',
    );
    return rows;
  }

  async updateUser(id: number, partial: { username?: string; password?: string; role?: string }) {
    const fields: string[] = [];
    const values: any[] = [];
    if (partial.username) {
      fields.push('username = ?');
      values.push(partial.username);
    }
    if (partial.password) {
      const hashed = await bcrypt.hash(partial.password, 10);
      fields.push('password = ?');
      values.push(hashed);
    }
    if (partial.role) {
      fields.push('role = ?');
      values.push(partial.role);
    }
    if (fields.length === 0) return this.findById(id);
    values.push(id);
    await this.pool().execute(`UPDATE userr SET ${fields.join(', ')} WHERE id = ?`, values);
    return this.findById(id);
  }

  async deleteUser(id: number) {
    const [res] = await this.pool().execute<ResultSetHeader>('DELETE FROM userr WHERE id = ?', [id]);
    return { affectedRows: res.affectedRows };
  }

  async setRefreshToken(userId: number, refreshToken: string | null) {
    await this.pool().execute('UPDATE userr SET refresh_token = ? WHERE id = ?', [refreshToken, userId]);
  }

  async findByRefreshToken(refreshToken: string) {
    const [rows] = await this.pool().execute<RowDataPacket[]>(
      'SELECT id, username, role FROM userr WHERE refresh_token = ?',
      [refreshToken],
    );
    return rows[0];
  }
}