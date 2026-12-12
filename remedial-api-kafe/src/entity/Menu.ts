import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

export const KATEGORI_MENU = ['Kopi', 'Non-Kopi', 'Makanan'] as const;
export type KategoriMenu = (typeof KATEGORI_MENU)[number];

@Entity()
export class Menu {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'varchar' })
  nama!: string;

  @Column({ type: 'varchar' })
  kategori!: KategoriMenu;

  @Column({ type: 'int' })
  harga!: number;

  @Column({ type: 'int', default: 0 })
  stok!: number;
}
