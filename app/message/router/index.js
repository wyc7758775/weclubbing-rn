
import IMCreateGroup from "../page/create";
import IMForwardingGroupList from "../page/forwarding";
import IMDeleteGroupMembers from "../page/delete";
import IMAdministratorList from "../page/administrator";
import IMAddAdministrator from "../page/administrator/add";
import IMMyGroupList from "../page/grouplist";
import IMGroupChatSettings from "../page/setting";
import IMSendRedEnvelopePage from "../page/redenvelope";
import RedEnvelopeAddAttachment from "../page/redenvelope/attachment";
import redEnvelopeReceiveList from "../page/redenvelope/recordlist";
import IMGroupApply from "../page/apply";
import IMDeleteAdministratorList from "../page/administrator/delete";
import IMAuditToList from "../page/apply/page/audit/IMAuditToList";
import IMSelectInvitedMerchants from "../page/invitation";
import IMInviteGroupMembers from "../page/invitation/page/IMInviteGroupMembers";
import MerchantClerkBrowsingOccasion from "../../card/MerchantClerkBrowsingOccasion";
import IMCreatePartnerGroup from "../page/partner/page/create/IMCreatePartnerGroup";
import IMSelectedPartner from "../page/partner/page/selected/IMSelectedPartner";
import CameraPicturesImageView from "../component/camera/CameraPicturesImageView";
import CreatingAgentGroup from "../page/agentgroup/CreatingAgentGroup";
import QuickReplyPage from "../page/quick_language/QuickReplyPage";
import AddQuickReplyPage from "../page/quick_language/AddQuickReplyPage";
import IMForwardSessionPage from "../page/forward_session";

export default {
    IMCreateGroup : { screen: IMCreateGroup },
    IMForwardingGroupList : { screen: IMForwardingGroupList },
    IMDeleteGroupMembers : { screen: IMDeleteGroupMembers },
    IMAdministratorList : { screen: IMAdministratorList },
    IMAddAdministrator : { screen: IMAddAdministrator },
    IMMyGroupList : { screen: IMMyGroupList },
    IMGroupChatSettings : { screen: IMGroupChatSettings },
    IMSendRedEnvelopePage : { screen: IMSendRedEnvelopePage },
    RedEnvelopeAddAttachment : { screen: RedEnvelopeAddAttachment },
    redEnvelopeReceiveList : { screen: redEnvelopeReceiveList },
    IMGroupApply : { screen: IMGroupApply },
    IMDeleteAdministratorList : { screen: IMDeleteAdministratorList },
    IMAuditToList : { screen: IMAuditToList },
    IMInviteGroupMembers : { screen: IMInviteGroupMembers },
    IMSelectInvitedMerchants : { screen: IMSelectInvitedMerchants },
    IMCreatePartnerGroup : { screen: IMCreatePartnerGroup },
    IMSelectedPartner : { screen: IMSelectedPartner },
    CameraPicturesImageView : { screen: CameraPicturesImageView },
    MerchantClerkBrowsingOccasion : { screen: MerchantClerkBrowsingOccasion },
    CreatingAgentGroup : { screen: CreatingAgentGroup },
    QuickReplyPage : { screen: QuickReplyPage },
    AddQuickReplyPage : { screen: AddQuickReplyPage },
    IMForwardSessionPage : { screen: IMForwardSessionPage },

}
