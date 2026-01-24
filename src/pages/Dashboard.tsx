import { Layout } from '@/components/layout/Layout';
import { ClientDashboard } from '@/components/dashboard/ClientDashboard';
import { useUser } from '@/contexts/UserContext';

const Dashboard = () => {
  const { currentRole } = useUser();

  return (
    <Layout>
      {currentRole === 'client' ? (
        <ClientDashboard />
      ) : (
        <ClientDashboard /> // Freelancer dashboard would be separate
      )}
    </Layout>
  );
};

export default Dashboard;
