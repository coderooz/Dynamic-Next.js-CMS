// models/models.ts

import { ModelSchemaType, MetaProps, SectionProps } from "@/types/Models";
import mongoose, { Schema } from "mongoose";

const MetaSchema = new Schema<MetaProps>({
    title: {type: String, index: true},
    description: {type: String},
}, {
    _id: false
});

const SectionSchema = new Schema<SectionProps>({
    component: { type: String, require: true},
    props: {type: Schema.Types.Mixed, default: {}},
    varient: {type: String, default: "default"}
});

const ModelSchema = new Schema<ModelSchemaType>({
    slug: { type : String, require: true, unique: true},
    meta: MetaSchema,
    layout: {type: String, default: "default"},
    sections: [SectionSchema],
    updatedAt: {type: Date, default: Date.now},
    createdAt: {type: Date, default: Date.now}
}, {
    timestamps: true
});

export default mongoose.models.PageModel ||
  mongoose.model<ModelSchemaType>("PageModel", ModelSchema, "pages");
