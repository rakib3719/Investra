import { IsEmail, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ContactSubmissionDto {
  @ApiProperty({ example: 'John', description: 'First name of the inquirer' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  firstName: string;

  @ApiPropertyOptional({ example: 'Doe', description: 'Last name of the inquirer' })
  @IsString()
  @IsOptional()
  @MaxLength(100)
  lastName?: string;

  @ApiProperty({ example: 'john@example.com', description: 'Contact email address' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiPropertyOptional({ example: '+8801700000000', description: 'Phone number' })
  @IsString()
  @IsOptional()
  @MaxLength(30)
  phone?: string;

  @ApiProperty({ example: 'I would like to inquire about startup fundraising.', description: 'Message content' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(5000)
  message: string;
}
