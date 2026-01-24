import { Layout } from '@/components/layout/Layout';
import { ContractRoom } from '@/components/contract/ContractRoom';

const ContractDetail = () => {
  return (
    <Layout showFooter={false}>
      <ContractRoom />
    </Layout>
  );
};

export default ContractDetail;
