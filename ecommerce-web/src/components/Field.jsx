export default function Field({ label, name, error, as: Tag = 'input', ...rest}){
    return (
        <div>
            <label htmlFor={name} className="mb-1.5 block text-sm font-medium">
                {label}
            </label>
            <Tag id={name} name={name} className="input" {...rest} />
            {error && <p className="mt-1.5 text-sm text-danger">{error[0]}</p>}
        </div>
    )
}