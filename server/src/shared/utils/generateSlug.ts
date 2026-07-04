import slugify from "slugify";
import { Model } from "mongoose";

export async function generateUniqueSlug(
  name:  string,
  model: Model<any>,
): Promise<string> {
  const base  = slugify(name, { lower: true, strict: true });
  let slug    = base;
  let count   = 1;

  while (await model.exists({ slug })) {
    slug = `${base}-${count++}`;
  }

  return slug;
}