import { View, TextInput, Text, StyleSheet, TouchableOpacity, ViewStyle } from 'react-native';
import { useTheme } from '@/src/themes/Context';
import { createTextStyles } from '@/src/constants/TextStyles';
import { Eye, EyeOff, Mail, Lock, User } from 'lucide-react-native';
import { useState } from 'react';
import { GlassView } from '../common/GlassView';

interface CustomInputProps {
    label?: string;
    value: string;
    onChangeText: (text: string) => void;
    placeholder?: string;

    secureTextEntry?: boolean;
    keyboardType?: 'default' | 'email-address' | 'numeric' | 'phone-pad';
    autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';

    error?: string;
    icon?: 'mail' | 'lock' | 'user' | null;

    editable?: boolean;
    maxLength?: number;
}

const CustomInput = ({
    label,
    value,
    onChangeText,
    placeholder,
    secureTextEntry = false,
    keyboardType = 'default',
    autoCapitalize = 'none',
    error,
    icon = null,
    editable = true,
    maxLength,
}: CustomInputProps) => {
    const { theme } = useTheme();
    const FONTS = createTextStyles(theme);
    const styles = createStyles(theme, FONTS);

    const [isPasswordVisible, setIsPasswordVisible] = useState(false);

    const renderLeftIcon = () => {
        const iconColor = error ? theme.status.error : theme.placeholder;
        const iconSize = 20;

        switch (icon) {
            case 'mail':
                return <Mail size={iconSize} color={iconColor} />;
            case 'lock':
                return <Lock size={iconSize} color={iconColor} />;
            case 'user':
                return <User size={iconSize} color={iconColor} />;
            default:
                return null;
        }
    };

    const renderRightIcon = () => {
        if (!secureTextEntry) return null;

        return (
            <TouchableOpacity
                onPress={() => setIsPasswordVisible(!isPasswordVisible)}
                style={styles.iconButton}
            >
                {isPasswordVisible ? (
                    <EyeOff size={20} color={theme.placeholder} />
                ) : (
                    <Eye size={20} color={theme.placeholder} />
                )}
            </TouchableOpacity>
        );
    };

    const glassViewStyles = [
        styles.inputContainer,
        error && styles.inputContainerError,
        !editable && styles.inputContainerDisabled,
    ].filter(Boolean) as ViewStyle[];
    return (
        <View style={styles.container}>
            {label && <Text style={styles.label}>{label}*</Text>}

            <GlassView
                variant="input"
                style={glassViewStyles}
            >
                {icon && (
                    <View style={styles.leftIcon}>
                        {renderLeftIcon()}
                    </View>
                )}

                <TextInput
                    style={[
                        styles.input,
                        icon && styles.inputWithLeftIcon,
                        secureTextEntry && styles.inputWithRightIcon,
                    ]}
                    value={value}
                    onChangeText={onChangeText}
                    placeholder={placeholder}
                    placeholderTextColor={theme.placeholder}
                    secureTextEntry={secureTextEntry && !isPasswordVisible}
                    keyboardType={keyboardType}
                    autoCapitalize={autoCapitalize}
                    editable={editable}
                    maxLength={maxLength}
                />

                {renderRightIcon()}
            </GlassView>

            {error && <Text style={styles.errorText}>{error}</Text>}
        </View>
    );
};

const createStyles = (theme: any, FONTS: any) => StyleSheet.create({
    container: {
        marginBottom: 16,
        width: '100%',
    },
    label: {
        ...FONTS.text,
        color: theme.text.primary,
        marginBottom: 8,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',

        minHeight: 48,
    },
    inputContainerError: {

        borderColor: theme.status.error,
        borderWidth: 2,
    },
    inputContainerDisabled: {
        opacity: 0.5,
    },
    leftIcon: {
        paddingLeft: 16,
    },
    input: {
        flex: 1,
        paddingVertical: 12,
        paddingHorizontal: 12,
        color: theme.text.secondary,
        fontSize: 16,
    },
    inputWithLeftIcon: {
        paddingLeft: 8,
    },
    inputWithRightIcon: {
        paddingRight: 8,
    },
    iconButton: {
        paddingRight: 16, // Увеличиваем отступ справа
        paddingVertical: 12,
    },
    errorText: {
        color: theme.status.error,
        fontSize: 12,
        marginTop: 4,
    },
});

export default CustomInput;