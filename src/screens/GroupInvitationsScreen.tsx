import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import Toast from 'react-native-toast-message';
import { COLORS } from '../constants/colors';
import { Card } from '../components/Card';
import { LoadingOverlay } from '../components/LoadingOverlay';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { groupAPI } from '../services/api';

const GroupInvitationsScreen = ({ navigation }: any) => {
  const [invitations, setInvitations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actionDialog, setActionDialog] = useState<{
    visible: boolean;
    type: 'accept' | 'reject';
    invitation: any;
  }>({ visible: false, type: 'accept', invitation: null });

  const loadInvitations = useCallback(async () => {
    try {
      setLoading(true);
      const data = await groupAPI.getPendingInvitations();
      setInvitations(data);
    } catch (error) {
      console.error('Load invitations error:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to load invitations',
        position: 'top',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadInvitations();
  }, [loadInvitations]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadInvitations();
    setRefreshing(false);
  }, [loadInvitations]);

  const handleAccept = async () => {
    if (!actionDialog.invitation) return;

    try {
      const result = await groupAPI.acceptInvitation(actionDialog.invitation.id);
      
      Toast.show({
        type: 'success',
        text1: 'Invitation Accepted',
        text2: `You joined ${actionDialog.invitation.group_name}`,
        position: 'top',
      });

      setInvitations(invitations.filter(inv => inv.id !== actionDialog.invitation.id));
      setActionDialog({ visible: false, type: 'accept', invitation: null });

      // Navigate to group detail after a short delay
      setTimeout(() => {
        navigation.navigate('GroupDetail', { groupId: result.groupId });
      }, 500);
    } catch (error: any) {
      console.error('Accept invitation error:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.response?.data?.error || 'Failed to accept invitation',
        position: 'top',
      });
      setActionDialog({ visible: false, type: 'accept', invitation: null });
    }
  };

  const handleReject = async () => {
    if (!actionDialog.invitation) return;

    try {
      await groupAPI.rejectInvitation(actionDialog.invitation.id);
      
      Toast.show({
        type: 'info',
        text1: 'Invitation Rejected',
        text2: `You declined to join ${actionDialog.invitation.group_name}`,
        position: 'top',
      });

      setInvitations(invitations.filter(inv => inv.id !== actionDialog.invitation.id));
      setActionDialog({ visible: false, type: 'reject', invitation: null });
    } catch (error: any) {
      console.error('Reject invitation error:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.response?.data?.error || 'Failed to reject invitation',
        position: 'top',
      });
      setActionDialog({ visible: false, type: 'reject', invitation: null });
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString();
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <LoadingOverlay visible={loading && !refreshing} message="Loading invitations..." />

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />
        }
      >
        <View style={styles.content}>
          {invitations.length === 0 ? (
            <Card style={styles.emptyCard}>
              <Icon name="mail-open-outline" size={64} color={COLORS.textLight} />
              <Text style={styles.emptyText}>No pending invitations</Text>
              <Text style={styles.emptySubtext}>
                You're all caught up! Check back later for new group invitations.
              </Text>
            </Card>
          ) : (
            invitations.map((invitation) => (
              <Card key={invitation.id} style={styles.invitationCard}>
                <View style={styles.invitationHeader}>
                  <View style={styles.groupIconContainer}>
                    <Icon name="people" size={28} color={COLORS.primary} />
                  </View>
                  <View style={styles.invitationInfo}>
                    <Text style={styles.groupName}>{invitation.group_name}</Text>
                    {invitation.group_description && (
                      <Text style={styles.groupDescription} numberOfLines={2}>
                        {invitation.group_description}
                      </Text>
                    )}
                    <View style={styles.invitationMeta}>
                      <Text style={styles.invitedBy}>
                        Invited by {invitation.invited_by_name || 'Unknown'}
                      </Text>
                      <Text style={styles.invitedDate}>• {formatDate(invitation.created_at)}</Text>
                    </View>
                  </View>
                </View>

                <View style={styles.groupDetails}>
                  <View style={styles.detailItem}>
                    <Icon name="person-outline" size={16} color={COLORS.textSecondary} />
                    <Text style={styles.detailText}>{invitation.member_count} members</Text>
                  </View>
                  <View style={styles.detailItem}>
                    <Icon name="cash-outline" size={16} color={COLORS.textSecondary} />
                    <Text style={styles.detailText}>{invitation.currency}</Text>
                  </View>
                </View>

                <View style={styles.actions}>
                  <TouchableOpacity
                    style={styles.rejectButton}
                    onPress={() => setActionDialog({ visible: true, type: 'reject', invitation })}
                  >
                    <Icon name="close" size={18} color={COLORS.danger} />
                    <Text style={styles.rejectButtonText}>Decline</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.acceptButton}
                    onPress={() => setActionDialog({ visible: true, type: 'accept', invitation })}
                  >
                    <Icon name="checkmark" size={18} color="#fff" />
                    <Text style={styles.acceptButtonText}>Accept</Text>
                  </TouchableOpacity>
                </View>
              </Card>
            ))
          )}
        </View>
      </ScrollView>

      <ConfirmDialog
        visible={actionDialog.visible && actionDialog.type === 'accept'}
        title="Accept Invitation"
        message={`Do you want to join "${actionDialog.invitation?.group_name}"?`}
        icon="checkmark-circle"
        iconColor={COLORS.success}
        confirmText="Join Group"
        cancelText="Cancel"
        confirmColor={COLORS.success}
        onConfirm={handleAccept}
        onCancel={() => setActionDialog({ visible: false, type: 'accept', invitation: null })}
      />

      <ConfirmDialog
        visible={actionDialog.visible && actionDialog.type === 'reject'}
        title="Decline Invitation"
        message={`Are you sure you want to decline the invitation to "${actionDialog.invitation?.group_name}"?`}
        icon="close-circle"
        iconColor={COLORS.danger}
        confirmText="Decline"
        cancelText="Cancel"
        confirmColor={COLORS.danger}
        onConfirm={handleReject}
        onCancel={() => setActionDialog({ visible: false, type: 'reject', invitation: null })}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: 20,
  },
  invitationCard: {
    marginBottom: 16,
  },
  invitationHeader: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  groupIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.primary + '15',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  invitationInfo: {
    flex: 1,
  },
  groupName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 4,
  },
  groupDescription: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 18,
    marginBottom: 6,
  },
  invitationMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  invitedBy: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  invitedDate: {
    fontSize: 12,
    color: COLORS.textLight,
    marginLeft: 4,
  },
  groupDetails: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  detailText: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
  },
  acceptButton: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: COLORS.success,
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  acceptButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
  rejectButton: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: COLORS.danger,
  },
  rejectButtonText: {
    color: COLORS.danger,
    fontSize: 15,
    fontWeight: '600',
  },
  emptyCard: {
    alignItems: 'center',
    padding: 40,
    marginTop: 40,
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
    textAlign: 'center',
    lineHeight: 20,
  },
});

export default GroupInvitationsScreen;
