import { Module } from '@nestjs/common';
import { APP_FILTER, APP_INTERCEPTOR, APP_PIPE } from '@nestjs/core';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { GlobalExceptionFilter } from './common/filters/global-exception.filter';
import { ResponseInterceptor } from './common/interceptors/response.interceptor';
import { customValidationPipe } from './common/pipes/custom-validation.pipe';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './modules/auth/auth.module';
import { ProfileModule } from './modules/profile/profile.module';
import { VisitorInsightsModule } from './modules/visitor-insights/visitor-insights.module';
import { CampaignsModule } from './modules/campaigns/campaigns.module';
import { BookmarksModule } from './modules/bookmarks/bookmarks.module';
import { AdminModule } from './modules/admin/admin.module';
import { MediaModule } from './modules/media/media.module';
import { KycModule } from './modules/kyc/kyc.module';
import { SubscriptionsModule } from './modules/subscriptions/subscriptions.module';
import { CoursesModule } from './modules/courses/courses.module';
import { PortfolioModule } from './modules/portfolio/portfolio.module';
import { MessagesModule } from './modules/messages/messages.module';
import { CommitmentsModule } from './modules/commitments/commitments.module';
import { ConsultationsModule } from './modules/consultations/consultations.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { ContactModule } from './modules/contact/contact.module';

@Module({
  imports: [
    PrismaModule,
    AuthModule,
    ProfileModule,
    VisitorInsightsModule,
    CampaignsModule,
    BookmarksModule,
    AdminModule,
    MediaModule,
    KycModule,
    SubscriptionsModule,
    CoursesModule,
    PortfolioModule,
    MessagesModule,
    CommitmentsModule,
    ConsultationsModule,
    NotificationsModule,
    ContactModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_FILTER,
      useClass: GlobalExceptionFilter,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: ResponseInterceptor,
    },
    {
      provide: APP_PIPE,
      useValue: customValidationPipe,
    },
  ],
})
export class AppModule {}
