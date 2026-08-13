import { ArrayMinSize, IsArray, IsUrl } from 'class-validator';

export class CreateJobDto {
  @IsArray({ message: 'Поле urls должно быть массивом' })
  @ArrayMinSize(1, { message: 'Добавьте хотя бы один URL' })
  @IsUrl(
    {
      protocols: ['http', 'https'],
      require_protocol: true,
      require_tld: false,
    },
    { each: true, message: 'Каждый элемент urls должен быть корректным URL' },
  )
  urls!: string[];
}
