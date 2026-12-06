from django.core.management.base import BaseCommand
from django.core.management import call_command

class Command(BaseCommand):
    help = 'Populate all data (museums and regions)'

    def add_arguments(self, parser):
        parser.add_argument(
            '--clear',
            action='store_true',
            help='Clear all existing data before populating',
        )
        parser.add_argument(
            '--museums',
            type=int,
            default=100,
            help='Number of museums to create (default: 100)',
        )
        parser.add_argument(
            '--regions',
            type=int,
            default=50,
            help='Number of regions to create (default: 50)',
        )

    def handle(self, *args, **options):
        self.stdout.write(
            self.style.SUCCESS('Starting data population...\n')
        )

        # Populate regions first (as museums might reference them)
        self.stdout.write('Populating regions...')
        call_command(
            'populate_regions',
            clear=options['clear'],
            count=options['regions'],
            verbosity=1
        )

        # Then populate museums
        self.stdout.write('\nPopulating museums...')
        call_command(
            'populate_museums',
            clear=options['clear'],
            count=options['museums'],
            verbosity=1
        )

        self.stdout.write(
            self.style.SUCCESS(
                f'\nData population complete!'
                f'\nMuseums: {options["museums"]}'
                f'\nRegions: {options["regions"]}'
            )
        )