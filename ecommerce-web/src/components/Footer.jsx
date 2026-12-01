import { STORE_NAME } from "../config";

export default function Footer() {
    return (
        <footer className="mt-16 border-t border-line">
            <div className="mx-auto max-w-6xl px-4 py-6 text-sm text-muted">
                &copy; {new Date().getFullYear()} {STORE_NAME}
            </div>
        </footer>
    )
}