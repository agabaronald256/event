import { useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';

const TicketPurchase: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    navigate(`/events/${id}/checkout`, { replace: true, state: location.state });
  }, [id, location.state, navigate]);

  return null;
};

export default TicketPurchase;
