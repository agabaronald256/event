import { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

const TicketPurchase: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    navigate(`/events/${id}/checkout`, { replace: true });
  }, [id, navigate]);

  return null;
};

export default TicketPurchase;