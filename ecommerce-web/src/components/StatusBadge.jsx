const styles = {
    pending: 'border-accent/40 text-accent',
    confirmed: 'border-white/20 text-ink',
    shipped: 'border-white/20 text-ink',
    delivered: 'border-[#9bc4a8]/30 text-[#9bc4a8]',
    cancelled: 'border-danger/40 text-danger',
}

export default function StatusBadge({ status }) {
    return (
        <span className={`rounded-md border px-2 py-0.5 text-xs capitalize ${styles[status] ?? styles.confirmed}`}>
            {status}
        </span>
    )
}