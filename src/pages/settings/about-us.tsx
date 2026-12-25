import { useGetAboutQuery, useUpdateAboutMutation } from "@/redux/features/user/userApi";
import { PolicyEditor } from "@/components/ui/policy-editor";

const AboutUsPage = () => {
  const { data: aboutData, isLoading: isFetching } = useGetAboutQuery();
  const [updateAbout, { isLoading: isSaving }] = useUpdateAboutMutation();

  const handleSave = async (content: string) => {
    await updateAbout({ aboutUs: content }).unwrap();
  };

  return (
    <PolicyEditor
      title="About Us"
      description="Manage background and company overview content."
      initialContent={aboutData?.data?.aboutUs}
      isFetching={isFetching}
      isSaving={isSaving}
      onSave={handleSave}
      dataKey="aboutUs"
    />
  );
};

export default AboutUsPage;