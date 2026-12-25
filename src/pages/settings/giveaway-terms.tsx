import { useGetGiveawayTermsQuery, useUpdateGiveawayTermsMutation } from "@/redux/features/user/userApi";
import { PolicyEditor } from "@/components/ui/policy-editor";

const GiveawayTermsPage = () => {
  const { data: giveawayData, isLoading: isFetching } = useGetGiveawayTermsQuery();
  const [updateGiveawayTerms, { isLoading: isSaving }] = useUpdateGiveawayTermsMutation();

  const handleSave = async (content: string) => {
    await updateGiveawayTerms({ giveawayTerms: content }).unwrap();
  };

  return (
    <PolicyEditor
      title="Giveaway Terms & Eligibility"
      description="Manage rules, eligibility criteria, and disclaimers for giveaways."
      initialContent={giveawayData?.data?.giveawayTerms}
      isFetching={isFetching}
      isSaving={isSaving}
      onSave={handleSave}
      dataKey="giveawayTerms"
    />
  );
};

export default GiveawayTermsPage;
