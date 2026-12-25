import { useGetTermsQuery, useUpdateTermsMutation } from "@/redux/features/user/userApi";
import { PolicyEditor } from "@/components/ui/policy-editor";

const TermsConditionPage = () => {
  const { data: termsData, isLoading: isFetching } = useGetTermsQuery();
  const [updateTerms, { isLoading: isSaving }] = useUpdateTermsMutation();

  const handleSave = async (content: string) => {
    await updateTerms({ termsCondition: content }).unwrap();
  };

  return (
    <PolicyEditor
      title="Terms & Condition"
      description="Manage terms of service and user agreements."
      initialContent={termsData?.data?.termsCondition}
      isFetching={isFetching}
      isSaving={isSaving}
      onSave={handleSave}
      dataKey="termsCondition"
    />
  );
};

export default TermsConditionPage;