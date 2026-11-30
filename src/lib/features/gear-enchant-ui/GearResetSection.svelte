<script lang="ts">
	import * as AlertDialog from '#lib/components/ui/alert-dialog/index.ts';
	import { buttonVariants } from '#lib/components/ui/button/index.ts';
	import { josa } from 'es-hangul';
	import FormControl from './form/FormControl.svelte';
	import FormItem from './form/FormItem.svelte';
	import FormLabel from './form/FormLabel.svelte';
	import FormSection from './form/FormSection.svelte';

	let {
		target,
		description,
		disabled,
		onReset
	}: {
		target: string;
		description: string;
		disabled: boolean;
		onReset: () => void;
	} = $props();

	let open = $state(false);
	let cancelButton = $state<HTMLButtonElement | null>(null);
</script>

<FormSection>
	<FormItem>
		<FormLabel title={`${target} 초기화`} />
		<FormControl>
			<AlertDialog.Root bind:open>
				<AlertDialog.Trigger
					class={buttonVariants({ variant: 'destructive', size: 'sm' })}
					{disabled}
				>
					초기화
				</AlertDialog.Trigger>
				<AlertDialog.Content
					onOpenAutoFocus={(event) => {
						event.preventDefault();
						cancelButton?.focus();
					}}
				>
					<AlertDialog.Header>
						<AlertDialog.Title>{josa(target, '을/를')} 초기화할까요?</AlertDialog.Title>
						<AlertDialog.Description>{description}</AlertDialog.Description>
					</AlertDialog.Header>
					<AlertDialog.Footer>
						<AlertDialog.Cancel bind:ref={cancelButton}>취소</AlertDialog.Cancel>
						<AlertDialog.Action
							class={buttonVariants({ variant: 'destructive' })}
							onclick={() => {
								onReset();
								open = false;
							}}
						>
							초기화
						</AlertDialog.Action>
					</AlertDialog.Footer>
				</AlertDialog.Content>
			</AlertDialog.Root>
		</FormControl>
	</FormItem>
</FormSection>
