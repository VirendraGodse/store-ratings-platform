import { useAuth } from '../context/AuthContext';
import AdminDashboard from './admin/AdminDashboard';
import UserStores from './user/UserStores';
import OwnerDashboard from './owner/OwnerDashboard';

const Home = () => {
  const { user } = useAuth();
  if (user?.role === 'ADMIN') return <AdminDashboard />;
  if (user?.role === 'STORE_OWNER') return <OwnerDashboard />;
  return <UserStores />;
};

export default Home;
