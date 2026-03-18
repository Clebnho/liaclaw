import MediaLab from './MediaLab';

export const metadata = {
  title: 'Media Lab IA | LIA CLAW',
  description: 'Geração profissional de imagens e vídeos com Inteligência Artificial.',
};

export default function Page() {
  return (
    <div className="container py-10">
      <MediaLab />
    </div>
  );
}
