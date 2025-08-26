export function Footer() {
	return (
		<footer className='border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60'>
			<div className='container mx-auto px-4 py-8'>
				<div className='grid grid-cols-1 md:grid-cols-2 gap-8'>
					<div>
						<h3 className='text-lg font-semibold mb-4'>
							О Матрице Эйзенхауэра
						</h3>
						<div className='space-y-3 text-sm text-muted-foreground'>
							<p>
								Матрица Эйзенхауэра, также известная как Матрица
								Срочности-Важности, - это инструмент управления
								временем, разработанный Дуайтом Д. Эйзенхауэром,
								34-м президентом США. Этот метод помогает
								расставлять приоритеты задач, организуя их по
								срочности и важности.
							</p>
							<p>
								Эйзенхауэр говорил: "Важное редко бывает
								срочным, а срочное редко бывает важным." Это
								понимание привело к созданию мощной системы
								приоритизации.
							</p>
						</div>
					</div>

					<div>
						<h3 className='text-lg font-semibold mb-4'>
							Как Использовать Матрицу
						</h3>
						<div className='space-y-3 text-sm text-muted-foreground'>
							<div>
								<strong className='text-foreground'>
									Сделать Первым (Срочно и Важно):
								</strong>
								<p>
									Задачи, требующие немедленного внимания. Это
									ваши главные приоритеты.
								</p>
							</div>
							<div>
								<strong className='text-foreground'>
									Запланировать (Важно, Не Срочно):
								</strong>
								<p>
									Задачи, способствующие долгосрочным целям.
									Планируйте время для них.
								</p>
							</div>
							<div>
								<strong className='text-foreground'>
									Делегировать (Срочно, Не Важно):
								</strong>
								<p>
									Задачи, которые могут выполнить другие.
									Сосредоточьтесь на том, что можете сделать
									только вы.
								</p>
							</div>
							<div>
								<strong className='text-foreground'>
									Устранить (Не Срочно, Не Важно):
								</strong>
								<p>
									Поглотители времени, которые следует
									минимизировать или полностью устранить.
								</p>
							</div>
						</div>
					</div>
				</div>

				<div className='mt-8 pt-6 border-t text-center text-sm text-muted-foreground'>
					<p>
						Матрица Задач - современная реализация Матрицы
						Эйзенхауэра для эффективной приоритизации задач и
						управления временем.
					</p>
				</div>
			</div>
		</footer>
	);
}
