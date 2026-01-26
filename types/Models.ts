
import { Document } from "mongoose";


export interface MetaProps {
    title: string;
    description : string;
}

export interface SectionProps {
    component: string;
    props: unknown; 
    varient: string;
}

export interface ModelSchemaType extends Document {
    slug: string;
    meta: MetaProps;
    layout: string;
    sections: SectionProps[];
    updatedAt: Date;
    createdAt: Date;
}