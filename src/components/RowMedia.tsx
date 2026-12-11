import type { Category } from '../data/categories';
import { Book, Cassette, DiscCD, DiscLP, FilmCase } from './discs/Discs';

/** The piece of media that slides out of a format row on hover (and sits in the shop header). */
export function RowMedia({ cat }: { cat: Category }) {
  switch (cat.media) {
    case 'cd':
      return (
        <span className="row-media h-[70px] w-[70px]">
          <span className="media-spin absolute inset-0">
            <DiscCD className="absolute inset-0" />
          </span>
        </span>
      );
    case 'cassette':
      return (
        <span className="row-media w-[92px]">
          <Cassette className="block w-full" />
        </span>
      );
    case 'case':
      return (
        <span className="row-media w-[54px]">
          <FilmCase className="w-full" />
        </span>
      );
    case 'book':
      return (
        <span className="row-media w-[58px]">
          <Book className="w-full" />
        </span>
      );
    default:
      return (
        <span className="row-media h-[78px] w-[78px]">
          <span className="media-spin absolute inset-0">
            <DiscLP lbl={cat.label ?? '#2B5630'} className="absolute inset-0" />
          </span>
        </span>
      );
  }
}
