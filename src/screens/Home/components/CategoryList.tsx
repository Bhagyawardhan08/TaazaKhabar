// import React from 'react';
// import { ScrollView, TouchableOpacity, Text, StyleSheet } from 'react-native';
// import Icon from 'react-native-vector-icons/FontAwesome';

// interface Category {
//   id: string;
//   icon: string;
//   iconColor: string;
//   name: string;
// }

// interface CategoryListProps {
//   categories: Category[];
//   onCategoryPress: (categoryId: string) => void;
// }

// const CategoryList: React.FC<CategoryListProps> = ({ categories, onCategoryPress }) => {
//   return (
//     <ScrollView 
//       horizontal 
//       showsHorizontalScrollIndicator={false} 
//       style={styles.categoryContainer}
//     >
//       {categories.map((category) => (
//         <TouchableOpacity 
//           key={category.id}
//           style={styles.categoryTab}
//           onPress={() => onCategoryPress(category.id)}
//         >
//           <Icon name={category.icon} size={16} color={category.iconColor} />
//           <Text style={styles.categoryText}>{category.name}</Text>
//         </TouchableOpacity>
//       ))}
//     </ScrollView>
//   );
// };

// const styles = StyleSheet.create({
//   categoryContainer: {
//     paddingVertical: 8,
//     borderBottomWidth: 1,
//     borderBottomColor: '#eee',
//     backgroundColor: '#fff',
//   },
//   categoryTab: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     paddingHorizontal: 12,
//     marginRight: 5,
//   },
//   categoryText: {
//     marginLeft: 5,
//     fontSize: 14,
//   },
// });

// export default CategoryList;

// src/components/CategoryList.tsx
import React from 'react';
import { ScrollView, TouchableOpacity, Text, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome';

interface Category {
  id: string;
  icon: string;
  iconColor: string;
  name: string;
}

interface CategoryListProps {
  categories: Category[];
  onCategoryPress: (categoryId: string) => void;
}

const CategoryList: React.FC<CategoryListProps> = ({ categories, onCategoryPress }) => {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.categoryContainer}
    >
      {categories.map((category) => (
        <TouchableOpacity
          key={category.id}
          style={styles.categoryTab}
          onPress={() => onCategoryPress(category.id)}
        >
          <Icon name={category.icon || 'tags'} size={16} color={category.iconColor || '#000'} />
          <Text style={styles.categoryText}>{category.name}</Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  categoryContainer: {
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    backgroundColor: '#fff',
  },
  categoryTab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    marginRight: 5,
  },
  categoryText: {
    marginLeft: 5,
    fontSize: 14,
  },
});

export default CategoryList;
