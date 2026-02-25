import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import { COLORS } from '../constants/colors';
import { Card } from '../components/Card';
import { LoadingOverlay } from '../components/LoadingOverlay';
import { AlertDialog } from '../components/AlertDialog';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { categoryAPI } from '../services/api';

interface Category {
  id: number;
  name: string;
  type: 'expense' | 'income';
  icon: string;
  color: string;
  isDefault?: boolean;
}

const ICON_OPTIONS = [
  'home', 'cart', 'car', 'flash', 'restaurant', 'game-controller',
  'bag-handle', 'airplane', 'medical', 'school', 'briefcase', 'cash',
  'trending-up', 'wallet', 'gift', 'fitness', 'book', 'cafe',
  'construct', 'cut', 'pizza', 'shirt', 'basketball', 'paw',
];

const COLOR_OPTIONS = [
  '#EF4444', '#F59E0B', '#10B981', '#3B82F6', '#6366F1',
  '#EC4899', '#8B5CF6', '#14B8A6', '#F472B6', '#A78BFA',
];

const CategoriesScreen = ({ navigation }: any) => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<'expense' | 'income'>('expense');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  
  // Form state
  const [categoryName, setCategoryName] = useState('');
  const [selectedIcon, setSelectedIcon] = useState('home');
  const [selectedColor, setSelectedColor] = useState('#EF4444');
  
  // Dialog states
  const [alertDialog, setAlertDialog] = useState<{ visible: boolean; title: string; message: string; type: 'success' | 'error' | 'info' }>({ 
    visible: false, title: '', message: '', type: 'info' 
  });
  const [deleteDialog, setDeleteDialog] = useState<{ visible: boolean; category: Category | null }>({ 
    visible: false, category: null 
  });

  const loadCategories = useCallback(async () => {
    try {
      const data = await categoryAPI.getAll();
      console.log('=== CATEGORIES LOADED ===');
      console.log('Total categories:', data.length);
      console.log('Categories:', JSON.stringify(data, null, 2));
      // Check for duplicates
      const ids = data.map((c: any) => c.id);
      const duplicateIds = ids.filter((id: any, index: number) => ids.indexOf(id) !== index);
      if (duplicateIds.length > 0) {
        console.log('DUPLICATE IDs FOUND:', duplicateIds);
      }
      // Force a fresh state update
      setCategories([]);
      setTimeout(() => {
        setCategories(data);
      }, 0);
    } catch (error) {
      console.error('Load categories error:', error);
      setAlertDialog({ visible: true, title: 'Error', message: 'Failed to load categories', type: 'error' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    // Clear categories before reloading to force fresh data
    setCategories([]);
    try {
      const data = await categoryAPI.getAll();
      console.log('=== REFRESH CATEGORIES ===');
      console.log('Fresh data from API:', JSON.stringify(data, null, 2));
      setCategories(data);
    } catch (error) {
      console.error('Refresh error:', error);
      setAlertDialog({ visible: true, title: 'Error', message: 'Failed to refresh categories', type: 'error' });
    }
    setRefreshing(false);
  }, []);

  const handleAdd = () => {
    setEditingCategory(null);
    setCategoryName('');
    setSelectedIcon('home');
    setSelectedColor('#EF4444');
    setShowAddModal(true);
  };

  const handleEdit = (category: Category) => {
    setEditingCategory(category);
    setCategoryName(category.name);
    setSelectedIcon(category.icon);
    setSelectedColor(category.color);
    setShowAddModal(true);
  };

  const handleSave = async () => {
    if (!categoryName.trim()) {
      setAlertDialog({ visible: true, title: 'Error', message: 'Please enter category name', type: 'error' });
      return;
    }

    try {
      setLoading(true);
      if (editingCategory) {
        await categoryAPI.update(editingCategory.id, {
          name: categoryName,
          icon: selectedIcon,
          color: selectedColor,
        });
      } else {
        await categoryAPI.create({
          name: categoryName,
          type: activeTab,
          icon: selectedIcon,
          color: selectedColor,
        });
      }
      setShowAddModal(false);
      await loadCategories();
      setAlertDialog({ visible: true, title: 'Success', message: `Category ${editingCategory ? 'updated' : 'created'} successfully`, type: 'success' });
    } catch (error: any) {
      console.error('Save category error:', error);
      setAlertDialog({ visible: true, title: 'Error', message: error.response?.data?.error || 'Failed to save category', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = (category: Category) => {
    console.log('=== DELETE CATEGORY ===');
    console.log('Category to delete:', JSON.stringify(category, null, 2));
    setDeleteDialog({ visible: true, category });
  };

  const handleConfirmDelete = async () => {
    if (!deleteDialog.category) return;
    
    try {
      setLoading(true);
      console.log('Deleting category with ID:', deleteDialog.category.id);
      await categoryAPI.delete(deleteDialog.category.id);
      console.log('Category deleted successfully from backend');
      
      // Immediately remove from state instead of reloading
      setCategories(prevCategories => {
        const updated = prevCategories.filter(c => c.id !== deleteDialog.category!.id);
        console.log('Updated categories count:', updated.length);
        return updated;
      });
      
      setDeleteDialog({ visible: false, category: null });
      setAlertDialog({ visible: true, title: 'Success', message: 'Category deleted successfully', type: 'success' });
    } catch (error: any) {
      console.error('Delete category error:', error);
      console.error('Error response:', error.response?.data);
      setDeleteDialog({ visible: false, category: null });
      setAlertDialog({ visible: true, title: 'Error', message: error.response?.data?.error || 'Failed to delete category', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const filteredCategories = categories.filter(c => c.type === activeTab);

  // Add debugging to identify duplicate keys
  console.log('=== FILTERED CATEGORIES ===');
  console.log('Active tab:', activeTab);
  console.log('Filtered count:', filteredCategories.length);
  const categoryIds = filteredCategories.map(c => c.id);
  const uniqueIds = new Set(categoryIds);
  console.log('Unique IDs count:', uniqueIds.size);
  console.log('All IDs:', categoryIds);
  if (categoryIds.length !== uniqueIds.size) {
    console.log('⚠️ DUPLICATE IDs DETECTED IN FILTERED CATEGORIES!');
    const duplicates = categoryIds.filter((id, index) => categoryIds.indexOf(id) !== index);
    console.log('Duplicate IDs:', duplicates);
  }

  // Remove duplicates based on ID to fix the duplicate rendering issue
  const uniqueFilteredCategories = filteredCategories.filter((category, index, self) =>
    index === self.findIndex((c) => c.id === category.id)
  );

  if (showAddModal) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.modalHeader}>
          <TouchableOpacity onPress={() => setShowAddModal(false)}>
            <Icon name="close" size={24} color={COLORS.text} />
          </TouchableOpacity>
          <Text style={styles.modalTitle}>
            {editingCategory ? 'Edit Category' : 'Add Category'}
          </Text>
          <TouchableOpacity onPress={handleSave}>
            <Text style={styles.saveButton}>Save</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.modalContent}>
          <Card>
            <Text style={styles.label}>Category Name</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter category name"
              value={categoryName}
              onChangeText={setCategoryName}
            />
          </Card>

          <Card style={styles.iconCard}>
            <Text style={styles.label}>Icon</Text>
            <View style={styles.iconGrid}>
              {ICON_OPTIONS.map((icon) => (
                <TouchableOpacity
                  key={icon}
                  style={[
                    styles.iconOption,
                    selectedIcon === icon && styles.iconOptionSelected,
                  ]}
                  onPress={() => setSelectedIcon(icon)}
                >
                  <Icon name={icon} size={24} color={selectedIcon === icon ? '#fff' : COLORS.text} />
                </TouchableOpacity>
              ))}
            </View>
          </Card>

          <Card style={styles.colorCard}>
            <Text style={styles.label}>Color</Text>
            <View style={styles.colorGrid}>
              {COLOR_OPTIONS.map((color) => (
                <TouchableOpacity
                  key={color}
                  style={[
                    styles.colorOption,
                    { backgroundColor: color },
                    selectedColor === color && styles.colorOptionSelected,
                  ]}
                  onPress={() => setSelectedColor(color)}
                >
                  {selectedColor === color && (
                    <Icon name="checkmark" size={20} color="#fff" />
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </Card>

          <Card style={styles.previewCard}>
            <Text style={styles.label}>Preview</Text>
            <View style={styles.preview}>
              <View style={[styles.previewIcon, { backgroundColor: selectedColor }]}>
                <Icon name={selectedIcon} size={24} color="#fff" />
              </View>
              <Text style={styles.previewText}>{categoryName || 'Category Name'}</Text>
            </View>
          </Card>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <LoadingOverlay visible={loading && !refreshing} message="Loading categories..." />
      
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Categories</Text>
        <TouchableOpacity onPress={handleAdd}>
          <Icon name="add-circle" size={28} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      {/* Tabs */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'expense' && styles.tabActive]}
          onPress={() => setActiveTab('expense')}
        >
          <Text style={[styles.tabText, activeTab === 'expense' && styles.tabTextActive]}>
            Expense
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'income' && styles.tabActive]}
          onPress={() => setActiveTab('income')}
        >
          <Text style={[styles.tabText, activeTab === 'income' && styles.tabTextActive]}>
            Income
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />
        }
        contentContainerStyle={styles.content}
      >
        {uniqueFilteredCategories.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Icon name="pricetags-outline" size={64} color={COLORS.textLight} />
            <Text style={styles.emptyText}>No categories yet</Text>
            <Text style={styles.emptySubtext}>Add your first category to get started</Text>
          </View>
        ) : (
          uniqueFilteredCategories.map((category) => (
            <Card key={category.id} style={styles.categoryCard}>
              <View style={styles.categoryContent}>
                <View style={[styles.categoryIcon, { backgroundColor: category.color }]}>
                  <Icon name={category.icon} size={24} color="#fff" />
                </View>
                <View style={styles.categoryInfo}>
                  <Text style={styles.categoryName}>{category.name}</Text>
                </View>
              </View>
              <View style={styles.categoryActions}>
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={() => handleEdit(category)}
                >
                  <Icon name="create-outline" size={20} color={COLORS.primary} />
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={() => handleDelete(category)}
                >
                  <Icon name="trash-outline" size={20} color={COLORS.danger} />
                </TouchableOpacity>
              </View>
            </Card>
          ))
        )}
      </ScrollView>

      <AlertDialog
        visible={alertDialog.visible}
        title={alertDialog.title}
        message={alertDialog.message}
        type={alertDialog.type}
        onClose={() => setAlertDialog({ visible: false, title: '', message: '', type: 'info' })}
      />

      <ConfirmDialog
        visible={deleteDialog.visible}
        title="Delete Category"
        message={`Are you sure you want to delete "${deleteDialog.category?.name}"? This action cannot be undone.`}
        icon="trash"
        iconColor={COLORS.danger}
        confirmText="Delete"
        cancelText="Cancel"
        confirmColor={COLORS.danger}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteDialog({ visible: false, category: null })}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 10,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  tabContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 16,
    gap: 8,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
  },
  tabActive: {
    backgroundColor: COLORS.primary,
  },
  tabText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  tabTextActive: {
    color: '#fff',
  },
  content: {
    padding: 20,
  },
  categoryCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  categoryContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  categoryIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  categoryInfo: {
    flex: 1,
  },
  categoryName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
  defaultBadge: {
    backgroundColor: COLORS.textLight + '20',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    alignSelf: 'flex-start',
    marginTop: 4,
  },
  defaultBadgeText: {
    fontSize: 10,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  categoryActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    padding: 8,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 8,
  },
  // Modal styles
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  saveButton: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.primary,
  },
  modalContent: {
    flex: 1,
    padding: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 12,
  },
  input: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: COLORS.text,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  iconCard: {
    marginTop: 16,
  },
  iconGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  iconOption: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COLORS.border,
  },
  iconOptionSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  colorCard: {
    marginTop: 16,
  },
  colorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  colorOption: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: 'transparent',
  },
  colorOptionSelected: {
    borderColor: '#fff',
  },
  previewCard: {
    marginTop: 16,
  },
  preview: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: COLORS.surface,
    borderRadius: 12,
  },
  previewIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  previewText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
});

export default CategoriesScreen;



