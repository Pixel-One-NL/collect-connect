import { EyeIcon } from '@phosphor-icons/react/dist/csr/Eye';
import { EyeSlashIcon } from '@phosphor-icons/react/dist/csr/EyeSlash';
import { useState } from 'react';

import Button from './Button';
import Input, { type InputProps } from './Input';

/** Password field with a show / hide toggle. */
export default function PasswordInput(props: Omit<InputProps, 'type' | 'trailing'>) {
    const [visible, setVisible] = useState(false);

    return (
        <Input
            {...props}
            type={visible ? 'text' : 'password'}
            trailing={
                <Button
                    variant="quiet"
                    size="sm"
                    iconOnly
                    className="size-7"
                    aria-label={visible ? 'Verberg wachtwoord' : 'Toon wachtwoord'}
                    aria-pressed={visible}
                    onClick={() => setVisible((current) => !current)}
                >
                    {visible ? <EyeSlashIcon size={16} /> : <EyeIcon size={16} />}
                </Button>
            }
        />
    );
}
