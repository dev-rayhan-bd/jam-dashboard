import { createBrowserRouter } from "react-router";
import MainLayout from "./layout/main-layout"; 
import AuthLayout from "./layout/auth-layout";
import { LoginPage } from "./pages/auth/login";
import { ForgotPasswordPage } from "./pages/auth/forgot-password";
import { VerifyCodePage } from "./pages/auth/verify-code";
import { ResetPasswordPage } from "./pages/auth/reset-password";
import OverviewPage from "./pages/dashboard/overview";
import UserManagement from "./pages/user-management/user-management";
import WeeklyPrize from "./pages/weekly-price/weekly-prize";
import MajorGiveaway from "./pages/major-giveaway/major-giveaway";
import CrewChoice from "./pages/crew/crew-choice";
import Un4seenWorldPage from "./pages/un4seen-world/un4seen-world";
import ChannelCreatePage from "./pages/channel-create/channel-create";
import ReportMessagePage from "./pages/report-message/report-message";
import ActiveCompetitionsPage from "./pages/active-competitions/active-competitions";
import ManageCompetitions from "./pages/manage-competitions";
import MusicManagement from "./pages/music-management";
import AddMilestoneRewards from "./pages/add-milestone-rewards/add-milestone-rewards";
import AnnouncementManagementPage from "./pages/announcement/announcement-management";
import RateMyRide from "./pages/rate-my-ride";
import IdeasManagement from "./pages/ideas-management";
import ShopifyCurationPage from "./pages/shopify-curation/shopify-curation";
import SupportChatPage from "./pages/support-chat/support-chat";

import TestRiderProgramme from "./pages/test-rider-programme/test-rider-programme";
import SocialShareSubmissions from "./pages/social-share-submissions/social-share-submissions";
import ProfileSettingsPage from "./pages/settings/profile";
import AboutUsPage from "./pages/settings/about-us";
import TermsConditionPage from "./pages/settings/terms-condition";
import PrivacyPolicyPage from "./pages/settings/privacy-policy";
import SyndicateTermsPage from "./pages/settings/syndicate-terms";
import GiveawayTermsPage from "./pages/settings/giveaway-terms";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <MainLayout />,
 children: [
      {
        index: true, // Home path-e OverviewPage dekhabe
        element: <OverviewPage />,
      },
      {
        path: "users",
        element: <UserManagement />, // Dashboard path-e OverviewPage dekhabe
      },
      {
        path: "prize",
        element: <WeeklyPrize />, 
      },
      {
        path: "giveaway",
        element: <MajorGiveaway />, 
      },
      {
        path: "crew",
        element: <CrewChoice />, 
      },
       { path: "world", element: <Un4seenWorldPage /> },
       { path: "channel", element: <ChannelCreatePage /> },
       { path: "reports", element: <ReportMessagePage /> },
       { path: "competitions", element: <ActiveCompetitionsPage /> },
       { path: "competitions/manage", element: <ManageCompetitions /> },
       { path: "music", element: <MusicManagement /> },
       { path: "rewards", element: <AddMilestoneRewards /> },
       { path: "announcements", element: <AnnouncementManagementPage /> },
      //  { path: "upload", element: <UploadStoryPage /> },
      //  { path: "premium", element: <PremiumUsersPage /> },
       { path: "test-rider", element: <TestRiderProgramme /> },
       { path: "rate-my-ride", element: <RateMyRide /> },
       { path: "ideas", element: <IdeasManagement /> },
       { path: "social-share", element: <SocialShareSubmissions /> },
       { path: "shopify", element: <ShopifyCurationPage /> },
       { path: "support-chat", element: <SupportChatPage /> },
       { path: "settings/profile", element: <ProfileSettingsPage /> },
       { path: "settings/about", element: <AboutUsPage /> },
       { path: "settings/privacy", element: <PrivacyPolicyPage /> },
       { path: "settings/terms", element: <TermsConditionPage /> },
       { path: "settings/syndicate-terms", element: <SyndicateTermsPage /> },
       { path: "settings/giveaway-terms", element: <GiveawayTermsPage /> },
    ],
  },
  {
    path: "/auth",
    element: <AuthLayout />,
 children: [
      { path: "login", element: <LoginPage /> },
      { path: "forgot-password", element: <ForgotPasswordPage /> },
      { path: "verify-code", element: <VerifyCodePage /> },
      { path: "reset-password", element: <ResetPasswordPage /> },
    ],
  },
]);
