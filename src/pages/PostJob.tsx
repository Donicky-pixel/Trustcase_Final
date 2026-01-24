import { Layout } from '@/components/layout/Layout';
import { PostJobWizard } from '@/components/job/PostJobWizard';

const PostJob = () => {
  return (
    <Layout showFooter={false}>
      <PostJobWizard />
    </Layout>
  );
};

export default PostJob;
