import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Назва товару обов'язкова"],
      trim: true,
    },
    category: {
      type: String,
      required: [true, "Категорія обов'язкова"],
    },
    description: {
      type: String,
      required: [true, "Опис обов'язковий"],
      trim: true,
    },
    price: {
      type: Number,
      required: [true, "Ціна обов'язкова"],
      min: [1, "Ціна повинна бути мінімум 1 грн"],
    },
    discount: {
      type: Number,
      default: 0,
      min: [0, "Знижка не може бути меншою за 0%"],
      max: [99, "Знижка не може бути більшою за 99%"],
    },
    stock: {
      type: Number,
      required: [true, "Кількість на складі обов'язкова"],
      min: [0, "Кількість не може бути від'ємною"],
      default: 0,
    },
    image: {
      type: String,
      required: [true, "Зображення обов'язкове"],
      validate: {
        validator: function (v) {
          return /^https?:\/\/.+/i.test(v);
        },
        message: "Невірний формат URL зображення (має бути http/https)",
      },
    },
  },
  {
    timestamps: true,
  }
);

productSchema.virtual("finalPrice").get(function () {
  if (this.discount > 0) {
    return Math.round(this.price * (1 - this.discount / 100));
  }
  return this.price;
});

productSchema.virtual("inStock").get(function () {
  return this.stock > 0;
});

productSchema.set("toJSON", { virtuals: true });
productSchema.set("toObject", { virtuals: true });

const Product = mongoose.model("Product", productSchema);

export default Product;