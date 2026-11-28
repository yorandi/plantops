import { SVGAttributes } from 'react';

/** PlantOps mark: a factory roofline with a gear window. */
export default function AppLogoIcon(props: SVGAttributes<SVGElement>) {
    return (
        <svg {...props} viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
            <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M4 36V14l9 6v-6l9 6v-6l9 6V4h5v32H4Zm16-12.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11Zm0 3a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5Z"
            />
        </svg>
    );
}
