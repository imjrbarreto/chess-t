import { Outlet } from 'react-router';
import { Brand } from '../components/Brand';

export function AuthLayout() {
    return (
        <main className="relative grid min-h-dvh place-items-center px-5 py-10">
            <div aria-hidden="true" className="paper-grid pointer-events-none absolute inset-0 [mask-image:linear-gradient(135deg,black,transparent_45%,transparent_55%,black)]" />
            <div className="relative w-full max-w-md">
                <div className="mb-6 text-center">
                    <Brand />
                </div>
                <Outlet />
            </div>
        </main>
    );
}
