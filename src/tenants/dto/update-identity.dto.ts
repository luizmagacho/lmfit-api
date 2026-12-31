import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsOptional, IsString, Matches, MaxLength, MinLength } from 'class-validator';
import { SLUG_PATTERN } from '../slug-rules';

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);

export class UpdateIdentityDto {
  @ApiPropertyOptional({ description: 'Novo endereço (<slug>.kivoni.com.br). O antigo continua valendo.' })
  @IsOptional()
  @Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
  @Matches(SLUG_PATTERN, { message: 'Endereço: de 3 a 40 letras, números ou hífen, sem acento nem espaço' })
  slug?: string;

  @ApiPropertyOptional({ description: 'Nome da loja exibido no site.' })
  @IsOptional()
  @Transform(trim)
  @IsString()
  @MinLength(2)
  @MaxLength(60)
  name?: string;

  @ApiPropertyOptional({ description: 'Título da página /catalogo; vazio volta para "Catálogo"' })
  @IsOptional()
  @Transform(trim)
  @IsString()
  @MaxLength(40)
  catalogTitle?: string;
}
