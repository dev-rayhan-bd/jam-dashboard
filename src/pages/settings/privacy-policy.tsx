import { useGetPrivacyQuery, useUpdatePrivacyMutation } from "@/redux/features/user/userApi";
import { PolicyEditor } from "@/components/ui/policy-editor";

const PrivacyPolicyPage = () => {
  const { data: privacyData, isLoading: isFetching } = useGetPrivacyQuery();
  const [updatePrivacy, { isLoading: isSaving }] = useUpdatePrivacyMutation();

  const handleSave = async (content: string) => {
    await updatePrivacy({ privacyPolicy: content }).unwrap();
  };

  return (
    <PolicyEditor
      title="Privacy Policy"
      description="Manage the official Privacy Policy for the platform."
      initialContent={privacyData?.data?.privacyPolicy}
      isFetching={isFetching}
      isSaving={isSaving}
      onSave={handleSave}
      dataKey="privacyPolicy"
    />
  );
};

export default PrivacyPolicyPage;