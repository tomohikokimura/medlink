class CreateUsersAndOccupations < ActiveRecord::Migration[8.1]
  def change
    create_table :users do |t|
      t.string :email, null: false
      t.string :password_digest, null: false
      t.string :role, null: false, default: "seeker"
      t.string :full_name, null: false
      t.string :locale, null: false, default: "en"

      t.timestamps
    end
    add_index :users, :email, unique: true
    add_index :users, :role

    create_table :occupations do |t|
      t.string :slug, null: false
      t.string :name, null: false
      t.string :category, null: false
      t.text :description
      t.integer :display_order, null: false, default: 0

      t.timestamps
    end
    add_index :occupations, :slug, unique: true
    add_index :occupations, :category
    add_index :occupations, :display_order
  end
end
