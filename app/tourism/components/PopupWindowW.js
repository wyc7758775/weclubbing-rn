import React from 'react';
import PropTypes from 'prop-types';
import {Modal, TouchableOpacity} from "react-native";

/**
 * 弹出层
 * @modifiedBy 韦斌
 * @modifyTime 2020/8/20 15:19
 */
class PopupWindowW extends React.PureComponent {

    constructor(props) {
        super(props);

    }

    static defaultProps = {
        children: null,
        visible: false,
        onClose: null,
        backgroundColor: 'rgba(10, 10, 10, 0.8)',
        animationType: 'fade',
        mOpacity: 1,
    };

    props: {

        /**
         * 布局内容
         */
        children: PropTypes.any,

        /**
         * 是否显示modal
         *
         * `visible`有可能的值是:
         *
         * - `'true'` 显示modal
         * - `'false'` 隐藏modal
         *
         */
        visible: PropTypes.bool,

        /**
         * 关闭函数
         */
        onClose?: PropTypes.func,

        /**
         * 关闭函数的透明度
         */
        mOpacity?: PropTypes.number,

        /**
         * modal的动画类型
         *
         * * `animationType`有可能的值是:
         *
         * - `'fade'` 淡入淡出 - 默认值
         * - `'slide'` 从底部滑入滑出
         * - `'none'` 没有动画,直接蹦出来
         */
        animationType?: 'none' | 'slide' | 'fade',


        style?: PropTypes.any
    };

    onClose = () => {
        let {onClose} = this.props;
        if (onClose) {
            onClose();
        }
    }

    render() {
        let {children, visible, backgroundColor, animationType, mOpacity, style} = this.props;
        let defaultStyle = {
            flex: 1,
            backgroundColor: backgroundColor,
            justifyContent: 'center',
            alignItems: 'center'
        }

        let temporaryResult;
        switch (animationType) {
            case "none":
                temporaryResult = animationType;
                break
            case "slide":
                temporaryResult = animationType;
                break;
            case "fade":
                temporaryResult = animationType;
                break;
            default:
                temporaryResult = 'fade';
                break;
        }
        return (
            <Modal transparent={true}
                   hardwareAccelerated={true}
                   visible={visible}
                   supportedOrientations={['portrait', 'landscape']}
                   animationType={temporaryResult}
                   onDismiss={this.onClose}
                   onRequestClose={this.onClose}>
                <TouchableOpacity style={[defaultStyle, style]} onPress={() => this.onClose()} activeOpacity={mOpacity}>
                    {children}
                </TouchableOpacity>
            </Modal>
        );
    }
}

export default PopupWindowW;
