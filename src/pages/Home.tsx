import { useNavigate } from 'react-router-dom';
import Button from '../components/Button';

export default function Home() {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 p-4 gap-6">
      <h1 className="text-3xl font-bold text-center">Bem-vindo ao AvBank</h1>
      <p className="text-center text-gray-700">
        Deseja entrar na sua conta ou criar uma nova?
      </p>
      <div className="flex gap-4">
        <Button onClick={() => navigate('/login')}>Login</Button>
        <Button onClick={() => navigate('/register')}>Criar Conta</Button>
      </div>
    </div>
  );
}
