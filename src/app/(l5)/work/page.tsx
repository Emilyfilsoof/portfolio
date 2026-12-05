import { redirect } from 'next/navigation';

/** The project index now lives on the home page. */
export default function WorkIndex() {
  redirect('/#projects');
}
