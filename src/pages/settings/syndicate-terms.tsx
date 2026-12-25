import { useGetSyndicateTermsQuery, useUpdateSyndicateTermsMutation } from "@/redux/features/user/userApi";
import { PolicyEditor } from "@/components/ui/policy-editor";

const SyndicateTermsPage = () => {
  const { data: syndicateData, isLoading: isFetching } = useGetSyndicateTermsQuery();
  const [updateSyndicateTerms, { isLoading: isSaving }] = useUpdateSyndicateTermsMutation();

  const handleSave = async (content: string) => {
    await updateSyndicateTerms({ syndicateTerms: content }).unwrap();
  };

  return (
    <PolicyEditor
      title="Syndicate Membership Terms & Conditions"
      description="Manage membership policies and terms for Un4seen Syndicate members."
      initialContent={syndicateData?.data?.syndicateTerms}
      isFetching={isFetching}
      isSaving={isSaving}
      onSave={handleSave}
      dataKey="syndicateTerms"
    />
  );
};

export default SyndicateTermsPage;
